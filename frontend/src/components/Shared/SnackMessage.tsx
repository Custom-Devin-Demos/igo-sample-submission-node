// Non-disruptive message at the bottom of any page. Used for messaged like
// - successful login
// - single validation error
// - expired token error

import React from 'react';
 
import { withStyles } from '@material-ui/core/styles';
import Snackbar from '@material-ui/core/Snackbar';

import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';

const styles = (theme: any) => ({
    close: {
        padding: 0,
        top: 0,
        right: 0,
        position: 'absolute',
    },
    // error: {
    //   color: theme.palette.textSecondary,
    // },

    success: {
        backgroundColor: theme.palette.secondary.light,
        fontSize: '1em',
        fontWeight: 'bold',
    },
    error: {
        backgroundColor: theme.palette.error.dark,
        fontSize: '1em',

        fontWeight: 'bold',
    },
    info: {
        backgroundColor: theme.palette.secondary.dark,
        fontSize: '1em',
        fontWeight: 'bold',
        // color: 'black'
    },
    warning: {
        fontSize: '1em',
        fontWeight: 'bold',
        backgroundColor: theme.palette.secondary.dark,
    },
});

class SimpleSnackbar extends React.Component<any, any> {
    state = {
        open: true,
    };

    handleClose = (event: any, reason: any) => {
        if (reason === 'clickaway') {
            return;
        }

        this.setState({ open: false });
        this.props.handleClose();
    };
    componentDidMount() {
        this.setState({ open: true });
    }

    render() {
        const { message, classes, variant } = this.props;
        return (
            <Snackbar
                open={this.state.open}
                // autoHideDuration={6000}
                onClose={this.handleClose as any}
                ContentProps={{
                    'aria-describedby': 'message-id',
                    className: variant ? classes[variant] : classes.info,
                }}
                message={<span id='message-id'>{message}</span>}
                action={[

                    <IconButton key='close' aria-label='Close' color='inherit' className={classes.close} onClick={this.handleClose as any}>
                        <CloseIcon />
                    </IconButton>,
                ]}
            />
        );
    }
}


export default withStyles(styles as any)(SimpleSnackbar);
