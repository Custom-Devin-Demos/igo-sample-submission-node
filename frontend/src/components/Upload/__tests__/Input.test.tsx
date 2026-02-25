import React, { Component } from 'react';
import renderer from 'react-test-renderer';
import { mount } from 'enzyme';
import TestInput from '../../Shared/formComponents/Input';

const Input = (props: any) => <TestInput {...props} />;
const onChange = jest.fn();

describe('Render Input', () => {
    it('render Input correctly', () => {
        const InputComponent = renderer.create(<Input onChange={onChange} />).toJSON();
        expect(InputComponent).toMatchSnapshot();
    });
});
