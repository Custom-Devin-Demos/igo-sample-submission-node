import React from 'react';
import { Translate } from 'react-localize-redux';
import { withStyles } from '@material-ui/core/styles';
import Checkbox from '@material-ui/core/Checkbox';
import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import CardContent from '@material-ui/core/CardContent';
import Card from '@material-ui/core/Card';
import Typography from '@material-ui/core/Typography';
import Fade from '@material-ui/core/Fade';

const CheckboxComponent = ({ id, value, onChange, classes, checked, hasHelptext }: any) => (
    <Translate>
        {({ translate }: any) => (
            <div className={classes.container}>
                <FormControlLabel
                    classes={{ label: classes.label }}
                    control={
                        <Checkbox
                            icon={<CheckBoxOutlineBlankIcon  />}
                            checkedIcon={<CheckBoxIcon  />}
                            checked={checked}
                            onChange={onChange(id)}
                            value={id}
                            
                        />
                    }
                    label={translate('upload.form.' + id + '_label')}
                />

                {hasHelptext && (
                    <div>
                        <Fade in={checked}>
                            <Card className={classes.card}>
                                <CardContent className={classes.content}>
                                    <Typography color='textSecondary'>{translate('upload.form.' + id + '_helptext')} </Typography>
                                </CardContent>
                            </Card>
                        </Fade>
                    </div>
                )}
            </div>
        )}
    </Translate>
);

CheckboxComponent.defaultProps = {
    id: 'checkbox',
};

const styles = (theme: any) => ({
    container: {
        color: theme.palette.text.secondary,
        marginLeft: 2 * theme.spacing(1),
        marginRight: 2 * theme.spacing(1),
        marginTop: -3 * theme.spacing(1),

        maxWidth: 310,
    },
    label: {
        fontSize: '.9em',
    },
    card: {
        maxWidth: 350,
    },
    content: {
        fontSize: '.6em',
        padding: '5px !important',
    },
});

export default withStyles(styles as any)(CheckboxComponent);
