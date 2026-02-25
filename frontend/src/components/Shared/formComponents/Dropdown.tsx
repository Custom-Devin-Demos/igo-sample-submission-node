import React, { Component } from 'react';
import MuiDownshift from 'mui-downshift';
import { Translate } from 'react-localize-redux';
import { withStyles } from '@material-ui/core/styles';

class Dropdown extends Component<any, any> {
    state = {
        filteredItems: this.props.items,
    };

    componentDidUpdate(prevProps: any) {
        if (this.props.items !== prevProps.items) {
            this.setState({ filteredItems: this.props.items });
        }
    }

    // limit items to those user input
    handleStateChange = (changes: any) => {
        if (typeof changes.inputValue === 'string') {
            const filteredItems = this.props.items.filter((item: any) => item.label.toLowerCase().includes(changes.inputValue.toLowerCase()));
            this.setState({ filteredItems });
        }
        if ((this as any).input && this.props.blurOnSelect) {
            (this as any).input.blur();
        }
    };
    render() {
        const { id, dynamic, items, error, onChange, onSelect, loading, value, autofocus, classes } = this.props;
        const { filteredItems } = this.state;
        return (
            <Translate>
                {({ translate }: any) => (
                    <div className={classes.textField}>
                        <MuiDownshift
                            items={filteredItems}
                            onChange={(e: any) => onChange((this as any).input)}
                            onStateChange={this.handleStateChange}
                            onSelect={dynamic ? (e: any) => onSelect((this as any).input.value) : undefined}
                            inputRef={(node: any) => {
                                (this as any).input = node;
                            }}
                            defaultSelectedItem={value}
                            getInputProps={() => ({
                                id: id,
                                className: classes.input,
                                autoFocus: autofocus,
                                error: error,
                                label: error ? translate('upload.form.fill_me') : translate('upload.form.' + id + '_label'),
                                helperText: items.length
                                    ? translate('upload.form.' + id + '_helptext') + ' (' + items.length + ' choices)'
                                    : translate('upload.form.' + id + '_helptext'),
                            })}
                            loading={loading}
                            includeFooter={dynamic}
                            menuItemCount={5}
                            focusOnClear
                        />
                    </div>
                )}
            </Translate>
        );
    }
}
(Dropdown as any).defaultProps = {
    id: 'test_me',
    items: [
        { label: 'defaultItemId', value: 'defaultItemValue' },
        { label: 'defaultItemId1', value: 'defaultItemValue1' },
    ],
};


const styles = (theme: any) => ({
    input: {
        // fontSize: '.4em',
    },
    textField: {
        margin: 2 * theme.spacing(1),
        minWidth: 310,
    },
});

export default withStyles(styles as any)(Dropdown);
